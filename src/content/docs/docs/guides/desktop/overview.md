---
title: "Desktop Apps (SipaPage)"
description: "Layouts, CSS framework freedom, and tab/sub-view patterns for desktop Sipa apps."
sidebar:
  order: 1
---

Sipa's `desktop` project template gives you a minimal, bundler-free SPA skeleton driven by [SipaPage](/docs/api/sipapage/) and [SipaHooks](/docs/api/sipahooks/). Use it whenever you want full control over your markup and styling without committing to a mobile UI shell.

## Architecture

Scaffold a desktop project with:

```bash
sipa new --type=desktop --name=my-desktop-app
cd my-desktop-app
sipa server
```

Every layout defines a `#page-container` target element where `SipaPage.load(...)` injects the active page HTML:

```html title="app/views/layouts/default/default.html"
<div class="app-shell">
    <nav id="top-navi-bar">
        <a href="#home" onclick="event.preventDefault(); SipaPage.load('home');">Home</a>
        <a href="#settings" onclick="event.preventDefault(); SipaPage.load('settings');">Settings</a>
    </nav>
    <main id="page-container"></main>
</div>
```

See [Create a new page](/docs/guides/guides-basics/create-a-new-page/) and [Create a new layout](/docs/guides/guides-basics/create-a-new-layout/) for the CLI generators and file conventions.

## Multi-layout patterns

Configure a default layout plus per-page overrides in `app/config/config.js`:

```javascript title="app/config/config.js"
SipaPage.setConfig({
    default_layout: 'default',
    default_layouts: {
        login: 'mini-dialog',
        'settings/account': 'with-sidebar',
    },
    keep_anchor: false,
    keep_params: true,
    cache_page_layout_requests: false,
    preserve_script_link_tags: true,
});
```

You can also override the layout for a single navigation call:

```javascript
SipaPage.load('help', { layout_id: 'mini-dialog' });
```

## Bring your own CSS framework

The desktop template imposes no CSS framework. Drop Bootstrap, Tailwind CSS, Pico CSS, Bulma, or your own design system into `app/assets/lib/` and run `sipa indexer` to register it in `app/index.html`. See [Add or remove libraries](/docs/guides/guides-basics/add-or-remove-libraries/) for details.

## Desktop tabs & sub-views pattern

On desktop, you can build deep-linkable tabs with zero extra router setup by combining a page (or [SipaElement](/docs/guides/elements/sipa-element/)) with [SipaUrl](/docs/api/sipaurl/):

```html title="app/views/pages/settings/settings.html"
<div class="settings-page">
    <div class="settings-tabs" role="tablist">
        <button type="button" data-tab="profile" onclick="SettingsPage.selectTab('profile')">Profile</button>
        <button type="button" data-tab="security" onclick="SettingsPage.selectTab('security')">Security</button>
        <button type="button" data-tab="notifications" onclick="SettingsPage.selectTab('notifications')">Notifications</button>
    </div>

    <section data-tab-panel="profile">Profile settings...</section>
    <section data-tab-panel="security" hidden>Security settings...</section>
    <section data-tab-panel="notifications" hidden>Notification settings...</section>
</div>
```

```javascript title="app/views/pages/settings/settings.js"
class SettingsPage extends SipaBasicView {
    static onInit() {
        const initialTab = SipaUrl.getParams().tab || 'profile';
        SettingsPage.selectTab(initialTab);
    }

    static selectTab(tabName) {
        const validTabs = ['profile', 'security', 'notifications'];
        const activeTab = validTabs.includes(tabName) ? tabName : 'profile';

        document.querySelectorAll('[data-tab]').forEach((btn) => {
            const isActive = btn.dataset.tab === activeTab;
            btn.classList.toggle('is-active', isActive);
            btn.setAttribute('aria-selected', String(isActive));
        });

        document.querySelectorAll('[data-tab-panel]').forEach((panel) => {
            panel.hidden = panel.dataset.tabPanel !== activeTab;
        });

        // Update ?tab=... in place without reloading the page
        SipaUrl.setParam('tab', activeTab);
    }
}
```

Opening `?page=settings&tab=security` directly (or refreshing the page) lands straight on the **Security** tab. For reusable interactive tab widgets across multiple pages, wrap the same pattern inside a `SipaElement` custom element.

:::tip[Looking for native mobile tabs?]
For `<ion-tabs>` with built-in `?page_tab=` URL syncing, per-tab history stepping, and lazy `data-page` views, see the [Mobile Tabs guide](/docs/guides/mobile/tabs/).
:::
