---
title: "Introducing SipaElement & Instant Hot Live Reload"
date: 2026-12-30
authors:
  - sipa
tags:
  - release
  - sipa-element
  - hmr
  - vitest
excerpt: Native Custom Elements in the Light DOM, fast Eta v4 templates patched with morphdom, zero-reload Hot Live Reload powered by sipa-live-server 0.1.0, and Vitest Browser Mode.
---

A major step forward just landed in the Sipa ecosystem: **`SipaElement`** brings modern, web-standards-based Custom Elements to Sipa, paired with zero-reload **Hot Live Reload (`SipaHmr`)** powered by **`sipa-live-server` `0.1.0`** and a full migration to **Vitest Browser Mode**.

Everything stays true to Sipa's core promise: *the code you write is the code you run and debug in the browser*—with no forced build step, no proprietary syntax, and no heavy abstractions.

## Why `SipaElement`?

The original `SipaComponent` proved how productive lightweight templates can be, yet its two-way parent/child syncing introduced subtle edge cases and unnecessary re-renders in larger component trees.

[`SipaElement`](/docs/guides/elements/sipa-element/) replaces that foundation with standard browser primitives while keeping `SipaComponent` completely untouched for full backwards compatibility:

- **Native Custom Elements** in the **Light DOM** — no Shadow DOM walls, full global CSS/SCSS freedom, and straightforward custom DOM manipulation whenever you need it
- **Eta v4 templates** (`<%= it.* %>`) compiled once and cached per subclass
- **morphdom diff-and-patch rendering** — fast DOM updates that preserve focus, scroll position, child boundaries, and live Light DOM `<slot>` composition
- **Unidirectional data flow (*Data Down, Events Up*)** via `prop(...)` and standard `CustomEvent` dispatching (`this.emit(...)`)
- **Microtask batching** via `queueMicrotask` so bursts of state updates coalesce cleanly into a single render pass

## Pure JavaScript, Zero Transpiler

Components look and behave like plain browser JavaScript—no JSX, no decorators, no compiler magic:

```js
class CounterCard extends SipaElement {
  static defaults = {
    label: 'Clicks',
    count: 0,
  };

  increment() {
    this.update({ count: this.state.count + 1 });
    this.emit('count-changed', { count: this.state.count });
  }

  template() {
    return `
      <div class="counter-card">
        <button onclick="instance(this).increment()">
          <%= it.label %>: <strong><%= it.count %></strong>
        </button>
        <div class="counter-card__body">
          <slot></slot>
        </div>
      </div>
    `;
  }
}

SipaElement.define(CounterCard);
```

Because `SipaElement` lives in the Light DOM, standard HTML attributes, event handlers like `onclick="instance(this).increment()"`, and plain CSS/SCSS rules all work exactly as you expect.

## Instant Hot Live Reload (`SipaHmr` + `sipa-live-server` 0.1.0)

Together with **`sipa-live-server` `0.1.0`** and [`SipaHmr`](/docs/guides/elements/hot-reload/), editing a `SipaElement` file patches your running component live in place—no full browser reload required:

- **State & DOM preserved:** runtime `state`, active inputs, child elements, `<slot>` content, and ad-hoc DOM tweaks stay intact while templates, methods, getters, and defaults update live
- **Smart default updates:** untouched default values pick up your edits automatically, and newly added `static defaults` attributes begin observing right away
- **Flicker-free CSS updates:** `.scss` files are ignored until Sass finishes compiling, then only the updated stylesheet refreshes cleanly
- **Visual highlight & atomic error overlay:** optional Web Animations feedback flashes updated elements, and syntax/runtime errors appear in an encapsulated Shadow DOM overlay while keeping the previous working version alive

Hot Live Reload is enabled by default in `sipa.json` and fully configurable:

```json
{
  "development_server": {
    "hot_reload": {
      "enabled": true,
      "highlight": true,
      "error_overlay": true
    }
  }
}
```

## Vitest Browser Mode & Redesigned Docs

Alongside `SipaElement` and `SipaHmr`, both the `sipa` framework repository and newly scaffolded `desktop`/`mobile` project templates have migrated from Karma/Jasmine to **Vitest Browser Mode** powered by Playwright and Chromium.

This documentation site has also been rebuilt with **Astro + Starlight**, adding local Pagefind full-text search, dedicated **Guides** and **API Reference** sidebar sections, an integrated **Blog**, and automated JSDoc API syncing.

## Where to go next

- Read the [`SipaElement` guide](/docs/guides/elements/sipa-element/) to build your first custom element
- Configure [Hot Live Reload (HMR)](/docs/guides/elements/hot-reload/) for your workflow
- Upgrading an existing app? Check the [Migration Guide (`SipaComponent` → `SipaElement`)](/docs/guides/elements/migration-from-sipa-component/)
- Compare Sipa side by side with React, Vue, and Angular in the [Framework Comparison](/docs/guides/framework-comparison/)
- Run real browser specs with [Testing your app (Vitest)](/docs/guides/guides-extras/testing-your-app/)
