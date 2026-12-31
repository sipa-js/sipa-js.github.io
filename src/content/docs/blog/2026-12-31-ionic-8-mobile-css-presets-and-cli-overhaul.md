---
title: "The Biggest Sipa Overhaul Yet: Ionic v8 Mobile PWAs, Desktop CSS Presets, Tailwind v4 & Smarter Routing"
date: 2026-12-31
authors:
  - sipa
tags:
  - release
  - ionic
  - mobile
  - presets
  - tailwind
  - cli
excerpt: Replacing OnsenUI with offline-ready Ionic Framework v8 PWAs, four modern desktop starter presets including built-in Tailwind CSS v4, selective share_params routing, sipa delete, and Playwright Chromium E2E verification across every template.
---

Right after introducing [`SipaElement` and zero-bundler Hot Live Reload](/blog/2026-12-30-introducing-sipa-element-and-hot-live-reload/), we shipped **the biggest structural overhaul in Sipa's recent history**—touching our mobile runtime, every desktop starter template, URL routing, the CLI lifecycle, and how we test scaffolded apps end to end.

And through all of it, our core rule stayed intact: *no forced app bundler, no CDN lock-in, and plain browser code you can inspect directly.*

:::tip[What's in this release wave]
- **Ionic Framework v8 replaces OnsenUI** as Sipa's mobile PWA stack—100% vendored offline with Ionicons, real Android Back-button sync, overlay dismissal priority, Dark Mode, and lazy `data-page` tabs.
- **Four modern desktop starter presets** (`plain`, `bootstrap`, `pico`, `tailwind`)—including **built-in Tailwind CSS v4** with live watching and production builds, zero local `node_modules` required.
- **Cleaner URL routing**—new templates default to `keep_params: false`, paired with selective **`share_params`** (`sessionStorage` + wildcard page groups) for parameters that *should* travel across pages.
- **Safe `sipa delete` (`sipa d`)**—completing the CLI lifecycle with surgical asset removal, reference warnings, protected-file guards, and `before_delete` / `after_delete` hooks.
- **Playwright Chromium E2E coverage**—every scaffolded template (all 4 desktop presets + mobile Ionic) is now verified in real Chromium in both dev and minified `dist` builds.
:::

---

## Goodbye OnsenUI, hello Ionic Framework v8

For years, Sipa's `mobile` template shipped with OnsenUI. It served us well, but its ecosystem slowed down while mobile web expectations moved on: adaptive iOS/Material aesthetics, first-class Dark Mode palettes, crisp web-component ergonomics, and reliable PWA gesture behavior.

Starting now, Sipa's `mobile` template is powered by **Ionic Framework (`@ionic/core` v8)** and **Ionicons**—while pages inside `<ion-nav>` still render in regular **Light DOM**. That means [`SipaElement`](/docs/guides/elements/sipa-element/), `morphdom`, [`SipaHmr`](/docs/guides/elements/hot-reload/), jQuery, and page-scoped SCSS all work natively right alongside Ionic's web components.

### 100% offline-ready, zero CDN, ESM-aware builds

Scaffold a new mobile project and run it immediately:

```bash
sipa new --type=mobile --name=my-mobile-app
cd my-mobile-app
sipa server
```

Both `@ionic/core` and `ionicons` (including every local `.svg` icon) are vendored right inside your project—zero runtime CDN calls:

```text
app/assets/lib/
├── ionic/
│   ├── ionic.esm.js
│   ├── css/
│   │   ├── ionic.bundle.css
│   │   └── palettes/dark.class.css
│   └── *.entry.js          # lazy-loaded Ionic component chunks
└── ionicons/
    ├── ionicons.esm.js
    └── svg/                # local SVG icons (zero CDN requests)
```

Because Ionic v8 ships modern ES module entrypoints and lazy chunks, we also upgraded `sipa build`:

- `<script type="module">` tags (`ionic.esm.js`, `ionicons.esm.js`) are skipped when concatenating the classic `app.min.js` bundle and preserved verbatim in `dist/default/index.html`.
- `sipa.json` copies `assets/lib/ionic` and `assets/lib/ionicons` via `build.static_files_to_copy` and ignores their CSS and chunk files in both `indexer.ignored_files` and `build.ignored_files`—so Sass never tries to re-parse Ionic v8 CSS and `sipa indexer` stays spotless.

### Bootstrapping & a real Android PWA Back button

The new Ionic integration introduces three dedicated classes—[SipaIonic](/docs/api/sipaionic/), [SipaIonicPage](/docs/api/sipaionicpage/), and [SipaIonicHooks](/docs/api/sipaionichooks/)—built specifically for installed PWAs without a Cordova or Capacitor shell.

Wait for Ionic's core custom elements in `app/config/init.js`:

```js title="app/config/init.js"
SipaIonic.init(() => {
  const page = SipaUrl.getParams().page || 'home';
  SipaIonicPage.load(page);
});
```

Then configure navigation, deep-link parent stacks, tab history, and Android overlay back-button handling in `app/config/config.js`:

```js title="app/config/config.js"
SipaIonicPage.setConfig({
  default_layout: 'default',
  history_trees: [
    ['home', 'settings'],
  ],
  keep_anchor: false,
  keep_params: false,
  share_params: {
    // locale: 'global',
    // date_from: ['dashboard', 'reports', 'reports/*'],
  },
  cache_page_layout_requests: false,
  preserve_script_link_tags: true,
  sync_history: true,
  push_tab_history: true,
  handle_overlay_back_button: true,
});
```

In an installed Android PWA, pressing the hardware Back button or using the system Back gesture *always* triggers Browser History (`popstate`). When `sync_history: true`, `SipaIonicPage` keeps `<ion-nav>` strictly synchronized 1:1 with Browser History using monotonic `sipaIonicIndex` markers:

- **Hardware Back & Forward:** Pops `<ion-nav>` with native transitions on Back and pushes back on Forward.
- **`<ion-back-button>` stays in sync:** Clicks are intercepted in capture phase and routed through `history.back()`, preventing stack/URL desync.
- **iOS edge swipe-back:** Pops triggered by `swipe-gesture="true"` are detected via `ionNavDidChange`, running lifecycle hooks and rewinding Browser History automatically.
- **Never traps root exit:** At stack depth `0`, Back lets Android exit or minimize the PWA as users expect.
- **Deep-link `history_trees`:** If someone opens `?page=settings` directly from a bookmark or shared link, `history_trees: [['home', 'settings']]` automatically seeds `home` beneath `settings` in both `<ion-nav>` and Browser History—so pressing Back slides cleanly to `home` instead of closing the app.

### Overlay back-button priority

With `handle_overlay_back_button: true`, opening any of these Ionic overlays pushes a lightweight history marker automatically:

| Component | Open event | Close event |
|---|---|---|
| `<ion-modal>` | `ionModalWillPresent` | `ionModalDidDismiss` |
| `<ion-alert>` | `ionAlertWillPresent` | `ionAlertDidDismiss` |
| `<ion-action-sheet>` | `ionActionSheetWillPresent` | `ionActionSheetDidDismiss` |
| `<ion-popover>` | `ionPopoverWillPresent` | `ionPopoverDidDismiss` |
| `<ion-menu>` | `ionWillOpen` | `ionDidClose` |

- Pressing Android or Browser Back while any overlay or side menu is open **dismisses that overlay first** without popping the page underneath.
- Closing an overlay via UI (Close button or backdrop) removes the marker automatically, so the very next Back press immediately pops the page (no double-back bug).
- Navigating directly from an open `<ion-menu>` (e.g. `SipaIonicPage.load('settings')` or `SipaIonicPage.load('home', { tab: 'elements' })`) closes the menu and reuses its history entry with zero `back()` + `pushState()` race conditions.

### First-class tabs: `page_tab` & lazy `data-page` views

Instead of cramming every tab into one bloated HTML file, `SipaIonicPage` lets each tab live in its own Sipa page directory right below its host page:

```text
app/views/pages/home/
├── home.html          # <ion-tabs> shell + <ion-tab-bar>
├── home.js            # HomePage (host controller)
├── overview/
│   ├── overview.html  # data-page="home/overview"
│   ├── overview.js    # HomeOverviewPage
│   └── overview.scss
├── elements/
│   ├── elements.html  # data-page="home/elements"
│   ├── elements.js    # HomeElementsPage
│   └── elements.scss
└── info/
    ├── info.html      # data-page="home/info"
    ├── info.js        # HomeInfoPage
    └── info.scss
```

Wire them declaratively inside `<ion-tabs>` using `data-page`:

```html title="app/views/pages/home/home.html"
<div class="ion-page">
  <ion-tabs id="home-tabs">
    <ion-tab tab="overview" data-page="home/overview"></ion-tab>
    <ion-tab tab="elements" data-page="home/elements"></ion-tab>
    <ion-tab tab="info" data-page="home/info"></ion-tab>

    <ion-tab-bar slot="bottom">
      <ion-tab-button tab="overview">
        <ion-icon name="home-outline"></ion-icon>
        <ion-label>Home</ion-label>
      </ion-tab-button>
      <ion-tab-button tab="elements">
        <ion-icon name="cube-outline"></ion-icon>
        <ion-label>Elements</ion-label>
      </ion-tab-button>
      <ion-tab-button tab="info">
        <ion-icon name="information-circle-outline"></ion-icon>
        <ion-label>Info</ion-label>
      </ion-tab-button>
    </ion-tab-bar>
  </ion-tabs>
</div>
```

What you get out of the box:

- **Lazy loading & preserved state:** Tab pages load only on first visit, run full `onInit()` / `onShow()` / `onHide()` / `onDestroy()` lifecycles (plus `SipaIonicHooks`), and preserve their DOM and input state when switching tabs.
- **Shareable URLs & deep-linking:** Every switch keeps `?page=home&page_tab=elements` in sync—refreshing or sharing the URL opens that exact tab.
- **Tab history & single-step pops:** With `push_tab_history: true`, Back/Forward steps cleanly through visited tabs, while `SipaIonicPage.popPage()` skips over tab history entries to return to the previous page in one step.
- **Clean programmatic API:** Call `SipaIonicPage.load('home', { tab: 'elements' })` or `SipaIonicPage.selectTab('info')` directly—no boilerplate wrapper methods needed.
- **Inline tabs still work:** For tiny views, omit `data-page` and place markup right inside `<ion-tab>`; URL syncing and tab history work identically.

### `SipaElement` inside Ionic Light DOM & instant Dark Mode

Because pages inside `<ion-nav>` stay in regular Light DOM, `SipaElement` components render Ionic UI primitives directly and update via `morphdom` with Hot Live Reload:

```js title="app/assets/elements/example-counter/example-counter.js"
class ExampleCounter extends SipaElement {
  static defaults = {
    label: 'Tap Counter',
    count: 0,
  };

  increment() {
    this.update({ count: Number(this.state.count) + 1 });
  }

  decrement() {
    this.update({ count: Number(this.state.count) - 1 });
  }

  reset() {
    this.update({ count: 0 });
  }

  template() {
    return `
      <ion-card>
        <ion-card-header>
          <ion-card-subtitle>SipaElement + Ionic Light DOM</ion-card-subtitle>
          <ion-card-title><%= it.label %></ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <ion-badge color="primary"><%= it.count %></ion-badge>
          <ion-button fill="outline" size="small" onclick="instance(this).decrement()">-</ion-button>
          <ion-button size="small" onclick="instance(this).increment()">Increment</ion-button>
          <ion-button fill="clear" size="small" onclick="instance(this).reset()">Reset</ion-button>
        </ion-card-content>
      </ion-card>
    `;
  }
}

SipaElement.define(ExampleCounter);
```

Drop it into any tab page as plain HTML:

```html
<example-counter label="Tap Counter" count="0"></example-counter>
```

And toggle Ionic's bundled dark palette (`assets/lib/ionic/css/palettes/dark.class.css`) with a single line:

```js
document.documentElement.classList.toggle('ion-palette-dark', enabled);
```

:::caution[Legacy OnsenUI compatibility]
Existing OnsenUI projects continue to work untouched: `SipaOnsen`, `SipaOnsenHooks`, and `SipaOnsenPage` remain bundled in `sipa.js` as deprecated APIs. For all new mobile projects, use the Ionic v8 stack.
:::

---

## Four modern desktop starter presets (including built-in Tailwind CSS v4)

Mobile wasn't the only side that got a ground-up upgrade. Our `desktop` template was completely modernized—and now supports **four CSS starter presets** right from `sipa new --preset=...`:

```bash
sipa new --type=desktop --preset=plain --name=my-plain-app
sipa new --type=desktop --preset=bootstrap --name=my-bootstrap-app
sipa new --type=desktop --preset=pico --name=my-pico-app
sipa new --type=desktop --preset=tailwind --name=my-tailwind-app
```

*(Running `sipa new` interactively lets you pick your preset from a prompt as well.)*

| Preset | Stack | Offline / Tooling | Best fit |
|---|---|---|---|
| `plain` *(default)* | Dependency-free CSS with custom properties | Zero external dependencies | Minimal custom designs & BYO CSS |
| `bootstrap` | Bootstrap 5 (`bootstrap.min.css` + `bootstrap.bundle.min.js`) | Vendored offline in `assets/lib/bootstrap/` | Classic component-rich UIs & dashboards |
| `pico` | Pico CSS v2 (`pico.min.css`, semantic HTML & `<dialog>`) | Vendored offline in `assets/lib/pico/` | Clean, lightweight semantic markup |
| `tailwind` | Tailwind CSS v4 (`tailwind.input.css` → `tailwind.css`) | Built-in watcher & build via Sipa CLI—no local `node_modules` | Utility-first styling with rapid iteration |

Every single preset ships with the same clean starter experience:

- Responsive navigation bar
- `home` and `settings` pages
- Working Light/Dark theme toggle
- URL-synced settings tabs (`?tab=...`)
- An interactive `<example-counter>` [`SipaElement`](/docs/guides/elements/sipa-element/) styled natively in that preset's CSS system
- A ready-to-run Vitest Browser Mode starter spec

### Spotlight: built-in Tailwind CSS v4 with zero local `node_modules`

Traditionally, adopting Tailwind meant installing Node tooling inside every project and wiring up your own watcher before writing a single class. With `--preset=tailwind`, **Sipa bundles `@tailwindcss/cli` and `tailwindcss` internally**:

- Run `sipa server` and Sipa automatically starts a live **Tailwind CSS v4 watcher** alongside the web server and Sass watcher.
- Run `sipa build` and Sipa recompiles and minifies `tailwind.css`, copies it cleanly into `dist/`, and keeps Tailwind CSS v4 syntax safely out of Sass.
- Your app directory stays completely clean—no local `yarn install` required.

Configuration lives right inside `sipa.json`:

```json title="sipa.json"
{
  "development_server": {
    "tailwind": {
      "enabled": true,
      "input": "assets/style/tailwind.input.css",
      "output": "assets/style/tailwind.css"
    }
  }
}
```

```css title="app/assets/style/tailwind.input.css"
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

@source "../../views";
@source "../elements";
@source "../components";
@source "../js";
@source "../../index.html";
```

`tailwind.input.css` is excluded via `indexer.ignored_files`, and both `tailwind.input.css` and `tailwind.css` stay in `build.ignored_files` so Sass leaves them untouched while `build.static_files_to_copy` ships the compiled `tailwind.css`.

### One `SipaElement`, every CSS system

Because `SipaElement` lives in the Light DOM, the exact same component pattern adapts effortlessly to semantic HTML frameworks like Pico CSS v2 or utility-first stacks like Tailwind CSS v4—zero style-injection hacks, zero Shadow DOM theming barriers:

```js title="Pico CSS v2 — app/assets/elements/example-counter/example-counter.js (template)"
template() {
  return `
    <article class="pico-counter">
      <header>
        <small>SipaElement + Pico CSS v2</small>
        <h3><%= it.label %></h3>
      </header>
      <div class="pico-counter__value">
        <strong><%= it.count %></strong>
      </div>
      <footer role="group">
        <button type="button" class="outline secondary" onclick="instance(this).decrement()">−</button>
        <button type="button" onclick="instance(this).increment()">+ Increment</button>
        <button type="button" class="outline" onclick="instance(this).reset()">Reset</button>
      </footer>
    </article>
  `;
}
```

```js title="Tailwind CSS v4 — app/assets/elements/example-counter/example-counter.js (template)"
template() {
  return `
    <div class="rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-zinc-700 dark:bg-zinc-800">
      <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
        SipaElement + Tailwind CSS v4
      </p>
      <h2 class="mt-1 text-xl font-semibold text-slate-900 dark:text-zinc-100"><%= it.label %></h2>
      <div class="my-5 flex justify-center">
        <span class="inline-flex min-w-16 items-center justify-center rounded-full bg-lime-600 px-5 py-2 text-3xl font-bold text-white shadow-sm dark:bg-lime-500 dark:text-zinc-950">
          <%= it.count %>
        </span>
      </div>
      <div class="flex flex-wrap items-center justify-center gap-2">
        <button type="button" class="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-700" onclick="instance(this).decrement()">
          −
        </button>
        <button type="button" class="rounded-lg bg-lime-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-lime-700 dark:bg-lime-500 dark:text-zinc-950 dark:hover:bg-lime-400" onclick="instance(this).increment()">
          + Increment
        </button>
        <button type="button" class="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-zinc-100" onclick="instance(this).reset()">
          Reset
        </button>
      </div>
    </div>
  `;
}
```

---

## Smarter URL routing: clean defaults & selective `share_params`

Historically, Sipa dragged query parameters across every navigation by default (`keep_params: true`). That made it convenient to keep something like `?locale=de` alive—but it quickly polluted unrelated URLs with leftover page-specific filters.

New desktop and mobile templates now default to **`keep_params: false`** (each page owns its own query parameters, while initial deep-link parameters and per-page Back/Forward parameters are preserved cleanly—and omitting `keep_params` still defaults to `true` for existing apps).

When you *do* want specific parameters shared across pages, use the new **`share_params`** config in both `SipaPage.setConfig` and `SipaIonicPage.setConfig`:

```js title="app/config/config.js"
SipaPage.setConfig({
  default_layout: 'default',
  keep_params: false,
  share_params: {
    locale: 'global',                                 // active on every page ('*' also works)
    date_from: ['dashboard', 'reports', 'reports/*'], // shared only across matching pages (wildcards supported)
  },
});
```

Key guarantees:

- **Independent of `keep_params`:** works the same whether `keep_params` is `false` or `true`.
- **Per-tab `sessionStorage` persistence:** shared group parameters survive detours through non-participating pages—and even reloads on those pages.
- **Authoritative start URL:** on a participating page, removing a shared parameter from the URL clears it instead of resurrecting a stale value.
- **Live sync & Back/Forward:** updating or removing a shared parameter with `SipaUrl.setParam(...)` / `removeParam(...)` or `load(..., { params, remove_params })` updates the store and applies cleanly on browser Back/Forward and `SipaIonicPage.popPage()`.
- **Protected routing keys:** `page` and `page_tab` are ignored automatically so routing can never be overwritten.

---

## Completing the CLI lifecycle: `sipa delete` (`sipa d`)

Generating pages, layouts, elements, styles, and scripts has long been one command away—deleting them safely was the missing piece. Now **`sipa delete`** (shortcut **`sipa d`**) handles all six asset types (`page`, `layout`, `element`, `component`, `style`, `javascript`):

```bash
# Preview everything that would be deleted (overrides --yes)
sipa delete --type=page --name=settings/user --dry-run

# Non-interactive delete for scripts, CI, or AI agents
sipa d --type=element --name=user-card --yes
```

`sipa delete` is built defensively from the ground up:

- **Surgical removal:** removes only the asset's own files and matching `index.html` tags (via a hardened `SipaCliIndexManager` that preserves CRLF/LF line endings, blank lines, and attribute variations), then prunes empty parent directories while keeping asset roots, nested sub-pages, and unknown extra files untouched.
- **Protected assets:** Tailwind input/output stylesheets and files listed in `indexer.ignored_files` cannot be deleted accidentally.
- **Pre-delete reference warnings:** scans source files for remaining references—including custom element tags, explicit `SipaElement.define(..., '<tag>')`, SCSS `@use`/`@import`/`@forward`, `sipa.json` references, and default layouts—before touching disk.
- **Strict non-TTY safety:** requires `--yes` in non-interactive environments (and `--dry-run` always overrides `--yes`).
- **New CLI hooks:** all templates now define `before_delete` and `after_delete` in `sipa.json`, invoked strictly around actual deletions (never on `--help`, `--dry-run`, validation errors, or canceled prompts).

---

## Verified in real Chromium: E2E coverage across all 5 templates

Every scaffolded template now ships with starter Vitest Browser Mode specs—and Sipa's own test suite (`440+` tests) scaffolds, indexes, builds, and executes **all four desktop presets** (`plain`, `bootstrap`, `pico`, `tailwind`) plus the **mobile Ionic v8 template** in Playwright Chromium:

- Tested in **both dev mode and minified `dist` builds**
- Verifies real navigation, tabs, modals/dialogs, Dark/Light mode toggles, `<example-counter>` `SipaElement` interactivity, and live Tailwind CSS v4 recompilation

:::note[Pages vs. Elements across every template]
All five templates demonstrate Sipa's core architecture philosophy: **Pages** (`SipaBasicView`) act as unique landscapes and coordinators with plain HTML, scoped SCSS/CSS, and static page JS, while **`SipaElement`** encapsulates reusable widgets like `<example-counter>`—never wrapping an entire unique screen inside one monolithic component.
:::

---

## Try it today & further reading

Upgrade the CLI and spin up either a mobile Ionic PWA or a Tailwind v4 desktop app in seconds:

```bash
npm install -g sipa

# Offline-ready mobile PWA (Ionic v8)
sipa new --type=mobile --name=my-mobile-app

# Desktop app with built-in Tailwind CSS v4
sipa new --type=desktop --preset=tailwind --name=my-tailwind-app

cd my-tailwind-app
sipa server
```

Dive into the updated guides and API reference:

- **Mobile (Ionic v8):** [Overview & Setup](/docs/guides/mobile/overview/), [Navigation, History & Android Back](/docs/guides/mobile/navigation-and-back-button/), and [Tabs (`page_tab` & `data-page`)](/docs/guides/mobile/tabs/)
- **Desktop & presets:** [Desktop Apps & Presets (`plain`, `bootstrap`, `pico`, `tailwind`)](/docs/guides/desktop/overview/)
- **Routing:** [Navigation, `keep_params` & `share_params`](/docs/guides/guides-extras/navigation-and-url-handling/)
- **CLI:** [Sipa CLI (`sipa delete` & non-interactive usage)](/docs/guides/guides-basics/sipa-cli/) and [CLI Hooks (`before_delete` / `after_delete`)](/docs/guides/guides-extras/cli-hooks/)
- **API Reference:** [`SipaIonic`](/docs/api/sipaionic/), [`SipaIonicPage`](/docs/api/sipaionicpage/), [`SipaIonicHooks`](/docs/api/sipaionichooks/), and [`SipaPage`](/docs/api/sipapage/)
- **Previous post:** [Introducing SipaElement & Instant Hot Live Reload](/blog/2026-12-30-introducing-sipa-element-and-hot-live-reload/)
