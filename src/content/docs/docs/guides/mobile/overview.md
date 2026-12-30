---
title: "Overview & Setup"
description: "Build offline-ready mobile PWAs with Sipa and Ionic Framework v8."
sidebar:
  order: 1
---

Sipa's `mobile` project template uses **Ionic Framework (`@ionic/core` v8)** and **Ionicons** to build offline-ready Progressive Web Apps without requiring a bundler.

Pages inside `<ion-nav>` render in regular Light DOM, so `SipaElement`, `morphdom`, `SipaHmr` (Hot Live Reload), jQuery, and page-scoped SCSS work out of the box alongside Ionic's native-feeling UI components.

## Create a mobile project

Scaffold a new Ionic mobile project with the Sipa CLI:

```bash
sipa new --type=mobile --name=my-mobile-app
cd my-mobile-app
sipa server
```

*(You can also run `sipa new` without flags to answer the interactive prompts.)*

Both `@ionic/core` and `ionicons` (including all local `.svg` icons) are vendored right inside your project:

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

No external CDN requests are made at runtime, so your PWA works offline from day one.

## Bootstrapping, config & hooks

Use [SipaIonic](/docs/api/sipaionic/) in `app/config/init.js` to wait until the DOM and core Ionic custom elements (`ion-app`, `ion-nav`) are registered before loading the initial page:

```javascript title="app/config/init.js"
SipaIonic.init(() => {
    const page = SipaUrl.getParams().page || 'home';
    SipaIonicPage.load(page);
});
```

Configure navigation, deep-link parent stacks, tab history, and Android back-button behavior in `app/config/config.js` with [SipaIonicPage](/docs/api/sipaionicpage/):

```javascript title="app/config/config.js"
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

#### Why `history_trees`?

If a user lands directly on a sub-page via a shared link or bookmark (for example `?page=settings`), there would otherwise be no parent page on the navigation stack and no default Back button — leaving the user stranded or exiting the PWA on Android Back.

Defining `history_trees: [['home', 'settings']]` tells `SipaIonicPage` to seed `home` beneath `settings` automatically so closing `settings` (via `<ion-back-button>` or Android Back) returns cleanly to `home`.

Register global lifecycle hooks with [SipaIonicHooks](/docs/api/sipaionichooks/) in `app/config/hooks.js`:

```javascript title="app/config/hooks.js"
SipaIonicHooks.beforeInitPage('on', (page_id) => {
    // runs before onInit() of every page (and tab data-page)
});

SipaIonicHooks.beforeShowPage('on', (page_id) => {
    // runs before onShow() of every page
});

SipaIonicHooks.beforeHidePage('on', (page_id) => {
    // runs before onHide() of every page
});

SipaIonicHooks.beforeDestroyPage('on', (page_id) => {
    // runs before onDestroy() of every page
});
```

## Side menu drawer layout (`<ion-menu>`)

The default layout wraps `<ion-nav>` inside a content container matched by `<ion-menu content-id="main-content">`:

```html title="app/views/layouts/default/default.html"
<ion-app>
    <ion-menu content-id="main-content" menu-id="main-menu" type="overlay">
        <ion-header>
            <ion-toolbar color="primary">
                <ion-title>Menu</ion-title>
            </ion-toolbar>
        </ion-header>
        <ion-content>
            <ion-list>
                <ion-item button detail="false" onclick="SipaIonicPage.load('home', { tab: 'overview' })">
                    <ion-icon slot="start" name="home-outline"></ion-icon>
                    <ion-label>Home</ion-label>
                </ion-item>
                <ion-item button detail="false" onclick="SipaIonicPage.load('home', { tab: 'elements' })">
                    <ion-icon slot="start" name="cube-outline"></ion-icon>
                    <ion-label>SipaElement</ion-label>
                </ion-item>
                <ion-item button detail="false" onclick="SipaIonicPage.load('settings')">
                    <ion-icon slot="start" name="settings-outline"></ion-icon>
                    <ion-label>Settings</ion-label>
                </ion-item>
            </ion-list>
        </ion-content>
    </ion-menu>

    <div class="ion-page" id="main-content">
        <ion-nav id="navigator" swipe-gesture="true"></ion-nav>
    </div>
</ion-app>
```

No wrapper methods are needed in `default.js`: when a menu item calls `SipaIonicPage.load(...)` while `<ion-menu>` is open, `SipaIonicPage` closes the menu automatically and reuses its overlay history entry so Back works in a single step.

## `SipaElement` inside Ionic Light DOM

Because pages live in regular Light DOM, [SipaElement](/docs/guides/elements/sipa-element/) works natively with Ionic web components, `morphdom` patching, and Hot Live Reload:

```javascript title="app/assets/elements/example-counter/example-counter.js"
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

## Dark Mode

The mobile template includes `assets/lib/ionic/css/palettes/dark.class.css` in `app/index.html`. Toggle Ionic's dark palette by switching `ion-palette-dark` on `document.documentElement`:

```javascript
document.documentElement.classList.toggle('ion-palette-dark', enabled);
```

## Production builds

`sipa build` handles Ionic's ES module assets automatically:

- `<script type="module">` tags (`ionic.esm.js`, `ionicons.esm.js`) are skipped when concatenating the classic `app.min.js` bundle and preserved verbatim in `dist/default/index.html`.
- `sipa.json` lists `assets/lib/ionic` and `assets/lib/ionicons` under `build.static_files_to_copy` and ignores their chunk and CSS files in both `indexer.ignored_files` and `build.ignored_files` so Sass does not re-parse Ionic v8 CSS and `sipa indexer` stays clean.

## Next steps

- [Navigation, History & Android Back](/docs/guides/mobile/navigation-and-back-button/) — `<ion-nav>` stacks, `history_trees` deep links, and overlay dismissal priority.
- [Tabs (`page_tab` & `data-page`)](/docs/guides/mobile/tabs/) — lazy-loaded Sipa pages per tab, URL syncing, and Back/Forward tab history.

:::caution[Legacy OnsenUI support]
The previous OnsenUI classes ([SipaOnsen](/docs/api/sipaonsen/), [SipaOnsenHooks](/docs/api/sipaonsenhooks/), and [SipaOnsenPage](/docs/api/sipaonsenpage/)) remain bundled in `sipa.js` for backwards compatibility with existing projects, but are deprecated for new apps.
:::
