---
title: "Navigation, History & Android Back"
description: "Stack navigation with ion-nav, 1:1 Browser History sync, deep-link history_trees, and Android PWA overlay back handling."
sidebar:
  order: 2
---

[SipaIonicPage](/docs/api/sipaionicpage/) wraps Ionic's `<ion-nav>` with serialized transitions, URL parameter/anchor handling, and strict 1:1 Browser History synchronization so installed Android PWAs and iOS swipe-back gestures behave like native apps.

## Stack navigation with `SipaIonicPage`

```javascript
// Push a page onto the stack (default if not already stacked)
SipaIonicPage.load('settings', { params: { section: 'appearance' } });

// Force pushing even if the page already exists on the stack
SipaIonicPage.load('details', { push: true });

// Replace the current top page without growing the history stack
SipaIonicPage.load('done', { replace: true });

// Reset the stack and rewind browser history to the root entry
SipaIonicPage.load('home', { reset: true });

// Pass Ionic transition options
SipaIonicPage.load('settings', {
    ionic: { animated: false },
});

// Pop back one or more pages (delegates to history.back() / history.go(-n))
SipaIonicPage.popPage();
SipaIonicPage.popPage({ times: 2 });
```

URL options (`params`, `keep_params`, `remove_params`, `anchor`, `keep_anchor`) work the same way as [SipaPage](/docs/guides/guides-extras/navigation-and-url-handling/).

## 1:1 Browser History & Android PWA Back button

In an installed Android PWA (without a Cordova/Capacitor shell), pressing the hardware Back button or using the system Back gesture always triggers Browser History (`popstate`).

When `sync_history: true` (the default), `SipaIonicPage` tracks every entry with a monotonic index (`sipaIonicIndex`) in `history.state`:

- **Back & Forward:** Browser/Android Back pops `<ion-nav>` with native transitions; Forward pushes back onto the stack.
- **`<ion-back-button>` clicks:** Intercepted in capture phase and routed through `history.back()` instead of popping `<ion-nav>` behind the browser's back, preventing history desync.
- **iOS edge swipe-back:** Pops initiated by Ionic's `swipe-gesture="true"` are detected via `ionNavDidChange`, firing the matching lifecycle hooks and rewinding the Browser History entry automatically.
- **Root exit:** At stack depth `0`, Back is never trapped so Android exits or minimizes the PWA as expected.

## Deep-link `history_trees`

When a user opens a sub-page URL directly (for example `?page=settings`), configure `history_trees` in `app/config/config.js` so Back navigates up to the parent stack instead of closing the PWA:

```javascript title="app/config/config.js"
SipaIonicPage.setConfig({
    default_layout: 'default',
    history_trees: [
        ['home', 'settings'],
        ['home', 'products', 'product-detail'],
    ],
    sync_history: true,
});
```

Opening `?page=settings` directly seeds `home` beneath `settings` in both `<ion-nav>` and Browser History. Pressing Android Back slides smoothly back to `home`. If a parent page in `history_trees` contains `<ion-tabs>`, its default tab is lazily initialized the moment Back reveals it.

## Overlay back-button priority

When `handle_overlay_back_button: true` (the default), opening an Ionic overlay automatically pushes a lightweight overlay marker onto Browser History:

| Component | Open event | Close event |
|-----------|------------|-------------|
| `<ion-modal>` | `ionModalWillPresent` | `ionModalDidDismiss` |
| `<ion-alert>` | `ionAlertWillPresent` | `ionAlertDidDismiss` |
| `<ion-action-sheet>` | `ionActionSheetWillPresent` | `ionActionSheetDidDismiss` |
| `<ion-popover>` | `ionPopoverWillPresent` | `ionPopoverDidDismiss` |
| `<ion-menu>` | `ionWillOpen` | `ionDidClose` |

Pressing Android/Browser Back while any overlay or side menu is open **dismisses that overlay first** without popping the active page underneath.

### Modal & alert examples

```javascript title="app/views/pages/home/overview/overview.js"
class HomeOverviewPage extends SipaBasicView {
    static async openDemoModal() {
        const modal = document.createElement('ion-modal');
        modal.innerHTML = `
            <ion-header>
                <ion-toolbar>
                    <ion-title>Demo Modal</ion-title>
                    <ion-buttons slot="end">
                        <ion-button onclick="HomeOverviewPage.closeDemoModal()">Close</ion-button>
                    </ion-buttons>
                </ion-toolbar>
            </ion-header>
            <ion-content class="ion-padding">
                <p>Press Back to close this modal without leaving the page.</p>
            </ion-content>
        `;
        HomeOverviewPage._active_modal = modal;
        modal.addEventListener('ionModalDidDismiss', () => {
            if (HomeOverviewPage._active_modal === modal) {
                HomeOverviewPage._active_modal = null;
            }
            modal.remove();
        });
        document.body.appendChild(modal);
        await modal.present();
    }

    static async closeDemoModal() {
        if (HomeOverviewPage._active_modal) {
            await HomeOverviewPage._active_modal.dismiss();
        }
    }

    static async openDemoAlert() {
        const alert_el = document.createElement('ion-alert');
        alert_el.header = 'Demo Alert';
        alert_el.message = 'Pressing Back dismisses this alert before navigating backward.';
        alert_el.buttons = ['OK'];
        alert_el.addEventListener('ionAlertDidDismiss', () => alert_el.remove());
        document.body.appendChild(alert_el);
        await alert_el.present();
    }
}
```

- **Closed via UI (Close button / backdrop):** `SipaIonicPage` automatically removes the overlay history marker so the very next Back press immediately pops the page (no double-back required).
- **Navigating from an open `<ion-menu>`:** Calling `SipaIonicPage.load('settings')` or `SipaIonicPage.load('home', { tab: 'elements' })` while the menu is open closes the menu and reuses its history slot cleanly with zero `back()` + `pushState()` race conditions.
