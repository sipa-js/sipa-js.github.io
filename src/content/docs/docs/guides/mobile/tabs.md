---
title: "Tabs (page_tab & data-page)"
description: "Structure mobile tabs as separate lazy-loaded Sipa pages with page_tab URL sync and Back/Forward tab history."
sidebar:
  order: 3
---

[SipaIonicPage](/docs/api/sipaionicpage/) includes first-class support for Ionic `<ion-tabs>` with URL synchronization (`?page=<host>&page_tab=<tab>`), Browser/Android Back & Forward tab history, and optional lazy-loaded Sipa pages per tab via `data-page`.

Two patterns are supported:

- **Separate Sipa page per tab (`data-page`)** *(recommended)* — keeps every tab isolated in its own `.html`, `.js`, and `.scss` files with lazy loading, preserved DOM state, and full lifecycle hooks.
- **Inline tabs** — place markup directly inside `<ion-tab tab="...">...</ion-tab>` without `data-page` for very small views. You still get automatic `page_tab` URL syncing and Back/Forward tab history.

## Directory structure (`data-page`)

Place tab pages right below their host page directory:

```text
app/views/pages/home/
├── home.html          # <ion-tabs> shell + <ion-tab-bar>
├── home.js            # HomePage (host controller)
├── home.scss
├── home.css
├── overview/
│   ├── overview.html  # data-page="home/overview"
│   ├── overview.js    # HomeOverviewPage
│   ├── overview.scss
│   └── overview.css
├── elements/
│   ├── elements.html  # data-page="home/elements"
│   ├── elements.js    # HomeElementsPage
│   ├── elements.scss
│   └── elements.css
└── info/
    ├── info.html      # data-page="home/info"
    ├── info.js        # HomeInfoPage
    ├── info.scss
    └── info.css
```

Include every tab page's `.js` and `.css` in `app/index.html` under `PAGE-JS` and `PAGE-CSS` (or run `sipa generate --type=page --name=home/overview` / `sipa indexer`):

```html title="app/index.html"
<!-- PAGE-JS -->
<script type="text/javascript" src="views/pages/home/home.js"></script>
<script type="text/javascript" src="views/pages/home/overview/overview.js"></script>
<script type="text/javascript" src="views/pages/home/elements/elements.js"></script>
<script type="text/javascript" src="views/pages/home/info/info.js"></script>
<script type="text/javascript" src="views/pages/settings/settings.js"></script>
<!-- /PAGE-JS -->
<!-- PAGE-CSS -->
<link rel="stylesheet" href="views/pages/home/home.css">
<link rel="stylesheet" href="views/pages/home/overview/overview.css">
<link rel="stylesheet" href="views/pages/home/elements/elements.css">
<link rel="stylesheet" href="views/pages/home/info/info.css">
<link rel="stylesheet" href="views/pages/settings/settings.css">
<!-- /PAGE-CSS -->
```

## Host page example

Define empty `<ion-tab>` elements with `data-page` attributes inside `<ion-tabs>`:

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

```javascript title="app/views/pages/home/home.js"
class HomePage extends SipaBasicView {
    static onInit() {
        // Tab pages (home/overview, home/elements, home/info) handle their own lifecycles.
    }
}
```

To switch tabs programmatically from anywhere in your app, call `SipaIonicPage.selectTab('elements')` or `SipaIonicPage.load('home', { tab: 'elements' })` directly — no wrapper method on `HomePage` is needed.

## Tab page example

Each tab page is a normal Sipa view extending `SipaBasicView` with its own scoped SCSS selector:

```html title="app/views/pages/home/elements/elements.html"
<div class="ion-page">
    <ion-header>
        <ion-toolbar>
            <ion-buttons slot="start">
                <ion-menu-button></ion-menu-button>
            </ion-buttons>
            <ion-title>SipaElement</ion-title>
        </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
        <example-counter label="'Tap Counter'" count="0"></example-counter>
    </ion-content>
</div>
```

```javascript title="app/views/pages/home/elements/elements.js"
class HomeElementsPage extends SipaBasicView {
    static onInit() {
        // Called once when the elements tab is lazy-loaded
    }

    static onShow() {
        // Called every time the elements tab becomes visible
    }

    static onHide() {
        // Called when switching away or pushing another page on top
    }

    static onDestroy() {
        // Called when the host home page is destroyed
    }
}
```

```scss title="app/views/pages/home/elements/elements.scss"
*[data-page-id='home/elements'] {
  // Styles scoped strictly to this tab page
}
```

You can also inspect active state inside any tab page — for example in `home/info/info.js`:

```javascript title="app/views/pages/home/info/info.js"
class HomeInfoPage extends SipaBasicView {
    static onInit() {
        HomeInfoPage._updateInfo();
    }

    static onShow() {
        HomeInfoPage._updateInfo();
    }

    static _updateInfo() {
        document.getElementById('home-info-sipa-version').textContent = Sipa.getVersion();
        document.getElementById('home-info-active-tab').textContent = SipaIonicPage.currentTabId() || '-';
        document.getElementById('home-info-stack-depth').textContent = String(SipaIonicPage.getPageStack().length);
    }
}
```

## Inline tabs (without `data-page`)

If a tab view is tiny and does not warrant separate files, omit `data-page` and place the markup directly inside `<ion-tab>`:

```html
<div class="ion-page">
    <ion-tabs id="profile-tabs">
        <ion-tab tab="general">
            <div class="ion-page"><ion-content class="ion-padding">General...</ion-content></div>
        </ion-tab>
        <ion-tab tab="privacy">
            <div class="ion-page"><ion-content class="ion-padding">Privacy...</ion-content></div>
        </ion-tab>
        <ion-tab-bar slot="bottom">
            <ion-tab-button tab="general"><ion-label>General</ion-label></ion-tab-button>
            <ion-tab-button tab="privacy"><ion-label>Privacy</ion-label></ion-tab-button>
        </ion-tab-bar>
    </ion-tabs>
</div>
```

`?page=profile&page_tab=privacy` and Back/Forward tab history still work identically.

## URL sync, deep-linking & tab history

Every tab switch updates the browser URL to keep `?page=<host>&page_tab=<tab>` shareable and reload-safe:

- **Deep-linking & reload:** Opening `/?page=home&page_tab=elements` directly selects the `elements` tab immediately and lazy-loads `home/elements`. Invalid `page_tab` values fall back safely to the first `<ion-tab>`.
- **`push_tab_history: true` *(default)*:** Each tab switch pushes a Browser History entry so Android/Browser Back and Forward step through visited tabs in order.
- **`push_tab_history: false`:** Set this in `SipaIonicPage.setConfig(...)` if you prefer `history.replaceState` on tab switches so Back leaves the tabbed page immediately.
- **Mixing tabs with stacked pages:** Pushing a non-tabbed page (`settings`) over `home?page_tab=elements` strips `page_tab` from the URL (`?page=settings`). Pressing Back returns to `?page=home&page_tab=elements` with the active tab intact.
- **Single-step `popPage()`:** Calling `SipaIonicPage.popPage()` on a tabbed page that sits over another page skips over all tab history entries recorded on that page and pops straight to the previous page in one step.
- **Deep-link `history_trees`:** If `home` sits beneath `settings` in `history_trees: [['home', 'settings']]` and the user opens `?page=settings` directly, pressing Back reveals `home` and lazily initializes its default tab (`home/overview`).

## Programmatic API & side-menu integration

```javascript
// Navigate directly to a page and open a specific tab (great for <ion-menu> items)
SipaIonicPage.load('home', { tab: 'elements' });

// Switch tab on the currently active host page
SipaIonicPage.selectTab('info');

// Switch tab without pushing a new history entry
SipaIonicPage.selectTab('info', { replace: true });

// Read current tab state
SipaIonicPage.currentPageId();     // => 'home'
SipaIonicPage.currentTabId();      // => 'elements'
SipaIonicPage.currentTabPageId();  // => 'home/elements'

// SipaBasicView.isLoaded() returns true for both host and active tab page
HomePage.isLoaded();               // => true
HomeElementsPage.isLoaded();       // => true
HomeOverviewPage.isLoaded();       // => false
```

:::note[Ionic v8 `<ion-tab-button>` IDs & events]
Ionic v8 overwrites custom `id` attributes on `<ion-tab-button>` with `tab-button-<tab>` on render, and emits `ionTabsDidChange` with `bubbles: false`. `SipaIonicPage` attaches listeners directly to each `<ion-tabs>` instance automatically — if you query tab buttons yourself (e.g. in Vitest specs), select by attribute: `document.querySelector('ion-tab-button[tab="elements"]')`.
:::

## Lifecycle & DOM preservation

| Action | Hooks & methods executed |
|--------|--------------------------|
| First load of `home` (default `overview`) | `HomePage.onInit` → `HomeOverviewPage.onInit` → `HomePage.onShow` → `HomeOverviewPage.onShow` |
| First switch to `elements` | `HomeOverviewPage.onHide` → `HomeElementsPage.onInit` → `HomeElementsPage.onShow` |
| Switch back to `overview` *(DOM preserved)* | `HomeElementsPage.onHide` → `HomeOverviewPage.onShow` *(no second `onInit`; form inputs & counter state stay intact)* |
| Push `settings` over `home` (`elements` active) | `HomeElementsPage.onHide` → `HomePage.onHide` → `SettingsPage.onInit` → `SettingsPage.onShow` |
| Back from `settings` to `home` | `SettingsPage.onHide` → `SettingsPage.onDestroy` → `HomePage.onShow` → `HomeElementsPage.onShow` |
| Reset / destroy `home` | `HomeElementsPage.onHide` → `HomePage.onHide` → `onDestroy` on all loaded tab pages & `HomePage` |

All matching `SipaIonicHooks` (`beforeInitPage`, `beforeShowPage`, `beforeHidePage`, `beforeDestroyPage`) fire right before each lifecycle method.
