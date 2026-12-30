---
title: "Migration: SipaComponent → SipaElement"
description: "Step-by-step guide with before/after examples for migrating legacy SipaComponent code to SipaElement."
sidebar:
  order: 3
---

[`SipaElement`](/docs/guides/elements/sipa-element/) is the modern, web-standards-based successor to legacy [`SipaComponent`](/docs/guides/elements/sipa-component/).

- **Existing projects keep working unchanged.** `SipaComponent` is intentionally left untouched to avoid breaking changes.
- **New components should use `SipaElement`.**
- **Migrate incrementally.** Both classes coexist cleanly in the same app and can even be nested inside each other.

## Side-by-side comparison

| Concept | `SipaComponent` (legacy) | `SipaElement` (recommended) |
|---|---|---|
| Base class | Custom JS class | Native `HTMLElement` (Custom Element) |
| DOM mode | Replaces placeholder tag | **Light DOM** (custom tag stays in DOM) |
| Instance tracking | Global array + `sipa-id` | The DOM node itself (`el instanceof SipaElement`) |
| Template engine | EJS (`<%= name %>`) | **Eta v4** (`<%= it.name %>`, `useWith: false`) |
| Re-render strategy | `el.replaceWith(this.node())` | **morphdom** diff-and-patch (`childrenOnly: true`) |
| Data flow | Bidirectional auto-sync (`parent ↔ child`) | **Unidirectional** (*Data Down, Events Up*) |
| Attributes / props | `eval()` + mandatory `attr-*` prefix | Native HTML + type coercion + `prop(...)` |
| Child aliases | Mandatory `sipa-alias` | Optional `data-alias` |
| Dynamic lists | `sipa-list` directive | Normal JS loop + `id` / `data-key` |
| Tree inspection | Live-mirrored `_data` | On-demand `dataTree()` snapshot |
| Render throttling | Fixed `100ms` (`FireOnce`) | `queueMicrotask` (default), `'frame'`, or `<ms>` |
| Hot Live Reload | Full page reload | **In-place HMR** via `SipaHmr` |

## Before & after examples

### 1. Component definition & registration

**Before (`SipaComponent`):**

```js
class UserBadgeComponent extends SipaComponent {
    constructor(data = {}, options = {}) {
        data.name ??= 'Guest';
        super(data, options);
    }

    static template() {
        return `<span class="badge"><%= name %></span>`;
    }
}
SipaComponent.register(UserBadgeComponent);
```

**After (`SipaElement`):**

```js
class UserBadge extends SipaElement {
    static defaults = {
        name: 'Guest',
    };

    template() {
        return `<span class="badge"><%= it.name %></span>`;
    }
}
SipaElement.define(UserBadge);
```

Note that `template()` is now an **instance method** using `it.*`, and `static defaults` automatically declares default state and `observedAttributes`.

### 2. Passing data & callbacks (parent → child)

**Before (`SipaComponent`):**

```html
<user-card-component
    sipa-alias="card"
    user="{ name: 'Ada' }"
    attr-class="highlight">
</user-card-component>
```

**After (`SipaElement`):**

```js
template() {
    return `
        <user-card
            class="highlight"
            data-alias="card"
            user="${prop(this.state.user)}"
            on-select="${prop((u) => this.handleSelect(u))}">
        </user-card>
    `;
}
```

Real HTML attributes (`class`, `id`, `style`, `disabled`, `aria-*`) need **no `attr-*` prefix**. Complex JS values use `prop(...)` instead of `eval()`.

### 3. Events (child → parent)

Stop relying on implicit two-way parent/child syncing. Emit explicit DOM events instead:

```js
// Child
this.emit('select', { user: this.state.user });

// Parent (classic HTML or addEventListener)
el.addEventListener('select', (e) => {
    this.update({ selected: e.detail.user });
});
```

### 4. Lists & keys

Replace `sipa-list` with a standard JavaScript loop in Eta and add `data-key` (or `id`) for stable morphdom reconciliation:

```html
<ul class="items">
  <% for (const item of it.items) { %>
    <li data-key="<%= item.id %>">
      <item-row item="<%= prop(item) %>"></item-row>
    </li>
  <% } %>
</ul>
```

### 5. Reading a nested state tree

Use `this.dataTree()` on demand (optionally `{ includeUnaliased: true }`) instead of reading live-synced nested `_data` objects. The returned snapshot separates `{ state, children }` cleanly to prevent key collisions.

### 6. Lifecycle mapping

| `SipaComponent` | `SipaElement` |
|---|---|
| `constructor(data, options)` | `static defaults = { ... }` + `onInit()` |
| `onRender()` / after append | `onInit()` (first mount) / `onAfterRender()` |
| `onDestroy()` | `onDestroy()` (ignores temporary DOM moves) |
| `element()` / `node()` | `this` (the DOM element *is* the instance) |

## Migration checklist

1. Generate the new element with `sipa g element` (creates files under `app/assets/elements/`).
2. Move defaults into `static defaults = { ... }` and extra native attributes into `static extraAttributes = [...]`.
3. Convert `static template()` to instance `template()` and prefix variables with `it.`.
4. Replace `attr-*` with normal HTML attributes and complex inline values with `prop(...)`.
5. Replace `sipa-list` with an Eta loop and `data-key` / `id`.
6. Replace implicit child→parent data sync with `this.emit(...)`.
7. Replace `this.element()` / `this.node()` references with `this`.
8. Run `yarn test` (Vitest Browser Mode) and test live editing with `sipa server` (Hot Live Reload).
