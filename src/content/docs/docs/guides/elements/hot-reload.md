---
title: "Hot Live Reload (HMR)"
description: "Edit SipaElement templates, methods, defaults, and CSS live without reloading the browser."
sidebar:
  order: 2
---

When running `sipa server` (powered by **`sipa-live-server` `>= 0.1.0`**), editing a [`SipaElement`](/docs/guides/elements/sipa-element/) updates only that component **in place** without a browser reload—keeping your runtime state, inputs, open panels, slots, and DOM modifications intact.

Pages, layouts, services, and config files still trigger a clean full-page reload by design.

See the reference documentation in [SipaHmr API](/docs/api/sipahmr/).

## Configuration (`sipa.json`)

Hot Live Reload is enabled by default in both `desktop` and `mobile` project templates:

```json title="sipa.json"
{
  "development_server": {
    "host": "0.0.0.0",
    "port": "7000",
    "mount": "/",
    "open": true,
    "open_url": "/?example=value",
    "hot_reload": {
      "enabled": true,
      "highlight": true,
      "error_overlay": true
    },
    "sass_watch_paths": [
      "assets/style",
      "assets/components",
      "assets/elements",
      "views"
    ]
  }
}
```

| Option | Default | Effect |
|---|---|---|
| `enabled` | `true` | Enable/disable JS Hot Reload for `SipaElement` (`false` forces full reloads). |
| `highlight` | `true` | Play a brief outline glow on reloaded elements via the Web Animations API (no DOM `class`/`style` mutation). |
| `error_overlay` | `true` | Show an encapsulated Shadow DOM error overlay on syntax/template/render errors instead of reloading. |

In production builds (`sipa build`), `sipa-live-server` is not present, so `SipaHmr` stays completely inactive.

## What gets updated live?

`SipaElement.define()` automatically tracks each file via `document.currentScript.src`. When you save a component `.js` file:

1. `sipa-live-server` batches rapid edits within `wait` ms (so simultaneous `.js` + `.css` saves arrive together).
2. `SipaHmr` fetches the updated file and evaluates it in an isolated function scope (`//# sourceURL=...` keeps DevTools stack traces accurate—no `Identifier has already been declared` error).
3. Prototype methods, getters/setters, static fields, and `defaults` are patched onto the existing registered class in place.
4. Eta template caches are cleared for the class **and all of its subclasses**.
5. Live instances re-render top-down via `morphdom`, preserving runtime `state`, live `<slot>` nodes, child components, and workaround modding.

CSS edits are injected **flicker-free**: the changed `<link>` is cloned with a cache-busting timestamp and inserted before the old `<link>` is removed on `onload`. `.scss` files are ignored by `sipa-live-server` so saving SCSS never triggers a reload before `sass --watch` finishes writing CSS.

## Smart-Default-Update & new attributes

When you edit `static defaults`:

- **New key added** — coerced from any existing HTML attribute on the element, or initialized from the new default if absent.
- **Default value changed** — live instances whose `state[key]` still equals the *previous* default (and is not overridden by an explicit HTML attribute) jump to the new default. User-modified values stay untouched.
- **Default key removed** — deleted from `state` only if it still equals the previous default and has no explicit HTML attribute.
- **New observed attribute** — because browsers only read `observedAttributes` once at `customElements.define()` time, `SipaHmr` attaches a dev-only `MutationObserver` strictly for newly added attributes (so existing native attributes never double-fire).

## Optional `onHotReload` hook

Implement `onHotReload(info)` on a `SipaElement` if you need custom re-binding after a live reload (for example re-attaching a listener created in `constructor()`):

```js
onHotReload({ tagName, urlPath, timestamp }) {
    console.log(`Reloaded <${tagName}> from ${urlPath}`);
}
```

## Error overlay & atomic rollback

If you save a JavaScript syntax error, invalid Eta template syntax, or runtime render error:

- `SipaHmr` **rolls back** the prototype, statics, metadata, template cache, and live instance states atomically.
- Your page stays alive with its state intact.
- A Shadow DOM overlay (`#sipa-hmr-error-overlay`) displays the file path, error message, and stack trace with **Close (`ESC`)** and **Reload Page** actions.
- The next valid save automatically dismisses the overlay and applies your update.

## Automatic fallback to full reload

Certain structural changes cannot be safely patched onto already-constructed instances. `SipaHmr` detects them automatically and falls back to a clean full-page reload with a clear console message:

- Editing `constructor()` or adding/changing non-static instance field declarations
- Using private `#fields` in the class
- Changing the superclass (`extends ...`)
- Renaming or removing a custom element tag
- Deleting (`unlink`) a file or editing a non-element file (pages, layouts, services, config)
